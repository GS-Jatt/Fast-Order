import styled from "styled-components";
import { Skeleton as Loader } from "../../ui/Skeleton";
import { MenuItem } from "./MenuItem";
import { SearchBar } from "../serach/searchBar";
import { useSearchParams } from "react-router-dom";
import { StateMessage as Empty } from "../../ui/StateMessage";
import { useGetMenuQuery } from "./menuApi";

export const List = styled.ul`
  padding: 10px;

  /* background-color: #f0edcc; */
`;

export function Menu() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search")?.trim() || undefined;
  const { data: items, isLoading, isError } = useGetMenuQuery({ q: search });

  if (isLoading) return <Loader />;
  if (isError)
    return <Empty>We couldn&apos;t load the menu. Please try again.</Empty>;

  return (
    <div>
      <SearchBar />
      {!items.length ? (
        <Empty>Nothing on the menu matches &ldquo;{search}&rdquo;</Empty>
      ) : (
        <List>
          {items.map((item) => (
            <MenuItem item={item} key={item.id} />
          ))}
        </List>
      )}
    </div>
  );
}
